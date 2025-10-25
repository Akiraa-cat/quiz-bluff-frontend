<template>
  <div class="min-h-screen p-4">
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="bg-white rounded-lg shadow-md p-4 mb-4 flex justify-between items-center">
        <div>
          <h2 class="text-xl font-bold">{{ match?.quizTitle || 'Quiz Bluff' }}</h2>
          <p class="text-sm text-gray-600">Code: {{ matchCode }}</p>
        </div>
        <div class="text-right">
          <p class="font-semibold">{{ player?.username }}</p>
          <p class="text-2xl font-bold text-darkRed">{{ player?.score || 0 }} pts</p>
          <span v-if="player?.role === 'JOKER'" class="inline-block bg-darkRed text-white px-3 py-1 rounded-full text-xs font-bold mt-1">
            JOKER
          </span>
        </div>
      </div>

      <!-- Waiting Screen -->
      <div v-if="!matchStarted" class="bg-white rounded-lg shadow-md p-8 text-center">
        <h2 class="text-2xl font-bold mb-4">Waiting for match to start...</h2>
        <div class="flex justify-center mb-4">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-darkRed"></div>
        </div>
        <p class="text-gray-600">{{ players.length }} player(s) joined</p>
      </div>

      <!-- Question Screen -->
      <div v-else-if="currentQuestion && !showResults" class="bg-white rounded-lg shadow-md p-6">
        <div class="mb-6">
          <div class="flex justify-between items-center mb-4">
            <span class="text-sm font-semibold text-gray-600">
              Question {{ currentQuestionIndex + 1 }} / {{ totalQuestions }}
            </span>
            <span class="text-lg font-bold text-darkRed">{{ timeLeft }}s</span>
          </div>
          <h3 class="text-2xl font-bold mb-6">{{ currentQuestion.question_text }}</h3>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            v-for="option in ['A', 'B', 'C', 'D']"
            :key="option"
            @click="selectAnswer(option)"
            :disabled="selectedAnswer !== null"
            :class="[
              'p-6 rounded-lg text-left font-semibold transition-all duration-300',
              selectedAnswer === option
                ? 'bg-warmBrown text-white scale-105'
                : 'bg-lightBrown hover:bg-warmBrown hover:text-white',
              selectedAnswer !== null && 'cursor-not-allowed opacity-75'
            ]"
          >
            <span class="text-xl mr-3">{{ option }}.</span>
            <span>{{ currentQuestion[`option_${option.toLowerCase()}`] }}</span>
          </button>
        </div>

        <div v-if="selectedAnswer" class="mt-4 text-center text-green-600 font-semibold">
          Answer submitted!
        </div>
      </div>

      <!-- Results Screen -->
      <div v-else-if="showResults" class="bg-white rounded-lg shadow-md p-6">
        <h3 class="text-2xl font-bold mb-4 text-center">Round Results</h3>
        
        <div class="mb-6 p-4 rounded-lg" :class="lastAnswerCorrect ? 'bg-green-100' : 'bg-red-100'">
          <p class="text-lg font-semibold text-center">
            {{ lastAnswerCorrect ? '✓ Correct!' : '✗ Wrong!' }}
          </p>
          <p class="text-center mt-2">
            Correct answer: <strong>{{ lastCorrectOption }}</strong>
          </p>
        </div>

        <div class="mb-4">
          <h4 class="font-semibold mb-2">Leaderboard</h4>
          <div class="space-y-2">
            <div
              v-for="(p, idx) in sortedPlayers.slice(0, 5)"
              :key="p.id"
              class="flex justify-between items-center p-3 rounded-lg bg-lightBrown"
            >
              <div class="flex items-center gap-3">
                <span class="font-bold text-lg">{{ idx + 1 }}.</span>
                <span>{{ p.username }}</span>
                <span v-if="p.role === 'JOKER'" class="text-xs bg-darkRed text-white px-2 py-1 rounded">
                  JOKER
                </span>
              </div>
              <span class="font-bold">{{ p.score }}</span>
            </div>
          </div>
        </div>

        <p class="text-center text-gray-600">Waiting for next question...</p>
      </div>

      <!-- Joker Vote Overlay -->
      <div v-if="showJokerVote" class="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-2xl p-8 max-w-md w-full text-center">
          <h2 class="text-3xl font-bold text-darkRed mb-4">⚠️ Joker Alert!</h2>
          <p class="text-lg mb-4">
            <strong>{{ jokerVoteTarget?.username }}</strong> has suspicious high score!
          </p>
          <p class="text-gray-600 mb-6">Vote to eliminate this player as a JOKER?</p>
          
          <div class="flex gap-4">
            <button
              @click="voteJoker(true)"
              :disabled="voted"
              class="flex-1 btn btn-primary disabled:opacity-50"
            >
              Yes, Eliminate!
            </button>
            <button
              @click="voteJoker(false)"
              :disabled="voted"
              class="flex-1 btn bg-gray-500 text-white hover:bg-gray-600 disabled:opacity-50"
            >
              No
            </button>
          </div>

          <p v-if="voted" class="mt-4 text-green-600 font-semibold">Vote recorded!</p>
          <p class="mt-2 text-sm text-gray-500">{{ voteTimeLeft }}s remaining</p>
        </div>
      </div>

      <!-- Vote Failed Message -->
      <div v-if="showVoteFailed" class="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-darkRed text-white px-6 py-4 rounded-lg shadow-lg z-50 animate-bounce">
        <p class="font-bold text-center">Joker masih berkeliaran, pilih jawabanmu dengan bijak.</p>
      </div>

      <!-- Match End Screen -->
      <div v-if="matchEnded" class="fixed inset-0 flex items-center justify-center z-50 p-4"
           :class="isJokerWin ? 'bg-black' : 'bg-gradient-to-br from-yellow-200 to-yellow-400'">
        <div class="text-center">
          <h1 v-if="isJokerWin" class="text-6xl font-bold text-red-600 mb-4 animate-pulse">
            🃏 JOKER MENANG! 🃏
          </h1>
          <h1 v-else class="text-6xl font-bold text-darkRed mb-4">
            🎉 {{ winner?.username }} Wins! 🎉
          </h1>
          
          <p v-if="isJokerWin" class="text-2xl text-white mb-8">
            Semua telah tertipu!
          </p>
          
          <div class="bg-white rounded-2xl p-8 max-w-md mx-auto">
            <h3 class="text-2xl font-bold mb-4">Final Scores</h3>
            <div class="space-y-2">
              <div
                v-for="(p, idx) in finalPlayers"
                :key="p.id"
                class="flex justify-between items-center p-3 rounded-lg"
                :class="idx === 0 ? 'bg-yellow-200' : 'bg-gray-100'"
              >
                <div class="flex items-center gap-2">
                  <span class="font-bold">{{ idx + 1 }}.</span>
                  <span>{{ p.username }}</span>
                  <span v-if="p.role === 'JOKER'" class="text-xs bg-darkRed text-white px-2 py-1 rounded">
                    JOKER
                  </span>
                </div>
                <span class="font-bold">{{ p.score }}</span>
              </div>
            </div>
          </div>

          <button @click="goHome" class="mt-8 btn btn-primary">
            Back to Home
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useSocket } from '@/composables/useSocket';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

export default {
  name: 'PlayPage',
  setup() {
    const router = useRouter();
    const { connect, emit, on, off } = useSocket();

    const matchCode = ref(localStorage.getItem('matchCode') || '');
    const playerId = ref(localStorage.getItem('playerId') || '');
    
    const match = ref(null);
    const player = ref(null);
    const players = ref([]);
    const matchStarted = ref(false);
    const currentQuestion = ref(null);
    const currentQuestionIndex = ref(0);
    const totalQuestions = ref(0);
    const selectedAnswer = ref(null);
    const showResults = ref(false);
    const lastAnswerCorrect = ref(false);
    const lastCorrectOption = ref('');
    const timeLeft = ref(20);
    const showJokerVote = ref(false);
    const jokerVoteTarget = ref(null);
    const voted = ref(false);
    const voteTimeLeft = ref(12);
    const showVoteFailed = ref(false);
    const matchEnded = ref(false);
    const winner = ref(null);
    const isJokerWin = ref(false);
    const finalPlayers = ref([]);

    let questionTimer = null;
    let voteTimer = null;

    const sortedPlayers = computed(() => {
      return [...players.value].sort((a, b) => b.score - a.score);
    });

    const loadMatchState = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/match/${matchCode.value}/state`);
        const data = await response.json();

        if (data.success) {
          match.value = data.match;
          players.value = data.match.players;
          player.value = players.value.find(p => p.id === playerId.value);
          matchStarted.value = !!data.match.startedAt;
          totalQuestions.value = data.match.questions.length;
        }
      } catch (err) {
        console.error('Failed to load match state:', err);
      }
    };

    const selectAnswer = async (option) => {
      if (selectedAnswer.value !== null) return;

      selectedAnswer.value = option;

      try {
        emit('submit_answer', {
          playerId: playerId.value,
          questionId: currentQuestion.value.id,
          selected_option: option
        });
      } catch (err) {
        console.error('Failed to submit answer:', err);
      }
    };

    const voteJoker = (vote) => {
      if (voted.value) return;
      
      voted.value = true;
      emit('joker_vote', {
        matchCode: matchCode.value,
        voterId: playerId.value,
        targetId: jokerVoteTarget.value?.id,
        vote
      });
    };

    const goHome = () => {
      localStorage.clear();
      router.push('/');
    };

    const startQuestionTimer = () => {
      timeLeft.value = 20;
      if (questionTimer) clearInterval(questionTimer);
      
      questionTimer = setInterval(() => {
        timeLeft.value--;
        if (timeLeft.value <= 0) {
          clearInterval(questionTimer);
        }
      }, 1000);
    };

    const startVoteTimer = () => {
      voteTimeLeft.value = 12;
      if (voteTimer) clearInterval(voteTimer);
      
      voteTimer = setInterval(() => {
        voteTimeLeft.value--;
        if (voteTimeLeft.value <= 0) {
          clearInterval(voteTimer);
        }
      }, 1000);
    };

    onMounted(() => {
      if (!matchCode.value || !playerId.value) {
        router.push('/');
        return;
      }

      const socket = connect();
      loadMatchState();

      emit('join_match', { matchCode: matchCode.value, playerId: playerId.value });

      on('match_started', (data) => {
        matchStarted.value = true;
        match.value = data.match;
        players.value = data.match.players;
        player.value = players.value.find(p => p.id === playerId.value);
      });

      on('question_started', (data) => {
        currentQuestion.value = data.question;
        currentQuestionIndex.value = data.index;
        selectedAnswer.value = null;
        showResults.value = false;
        startQuestionTimer();
      });

      on('round_results', (data) => {
        showResults.value = true;
        players.value = data.players;
        player.value = players.value.find(p => p.id === playerId.value);
        
        const myAnswer = data.answers.find(a => a.playerId === playerId.value);
        lastAnswerCorrect.value = myAnswer?.is_correct || false;
        lastCorrectOption.value = data.question.correct_option;
        
        if (questionTimer) clearInterval(questionTimer);
      });

      on('leaderboard_update', (data) => {
        players.value = data.players;
        player.value = players.value.find(p => p.id === playerId.value);
      });

      on('start_joker_vote', (data) => {
        if (player.value?.role === 'PLAYER') {
          showJokerVote.value = true;
          jokerVoteTarget.value = data.joker;
          voted.value = false;
          startVoteTimer();
        }
      });

      on('joker_eliminated', (data) => {
        showJokerVote.value = false;
        if (voteTimer) clearInterval(voteTimer);
      });

      on('vote_failed', () => {
        showJokerVote.value = false;
        showVoteFailed.value = true;
        if (voteTimer) clearInterval(voteTimer);
        
        setTimeout(() => {
          showVoteFailed.value = false;
        }, 3000);
      });

      on('match_end', (data) => {
        matchEnded.value = true;
        winner.value = data.winner;
        isJokerWin.value = data.isJokerWin;
        finalPlayers.value = data.players;
      });
    });

    onUnmounted(() => {
      off('match_started');
      off('question_started');
      off('round_results');
      off('leaderboard_update');
      off('start_joker_vote');
      off('joker_eliminated');
      off('vote_failed');
      off('match_end');
      
      if (questionTimer) clearInterval(questionTimer);
      if (voteTimer) clearInterval(voteTimer);
    });

    return {
      matchCode,
      match,
      player,
      players,
      matchStarted,
      currentQuestion,
      currentQuestionIndex,
      totalQuestions,
      selectedAnswer,
      showResults,
      lastAnswerCorrect,
      lastCorrectOption,
      timeLeft,
      sortedPlayers,
      showJokerVote,
      jokerVoteTarget,
      voted,
      voteTimeLeft,
      showVoteFailed,
      matchEnded,
      winner,
      isJokerWin,
      finalPlayers,
      selectAnswer,
      voteJoker,
      goHome
    };
  }
};
</script>