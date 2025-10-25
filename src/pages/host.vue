<template>
  <div class="min-h-screen p-4 bg-gradient-to-br from-cream to-lightBrown">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="bg-white rounded-lg shadow-md p-4 mb-4">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-2xl font-bold text-darkRed">{{ match?.quizTitle }}</h1>
            <p class="text-gray-600">Host: {{ match?.hostName }}</p>
          </div>
          <div class="text-center">
            <p class="text-sm text-gray-600">Match Code</p>
            <p class="text-4xl font-bold text-darkRed tracking-wider">{{ matchCode }}</p>
          </div>
          <div class="text-right">
            <p class="text-sm text-gray-600">Players</p>
            <p class="text-3xl font-bold">{{ players.length }}</p>
          </div>
        </div>
      </div>

      <!-- Setup Phase -->
      <div v-if="!matchStarted" class="bg-white rounded-lg shadow-md p-6">
        <h2 class="text-xl font-bold mb-4">Setup Questions</h2>
        
        <div class="space-y-4 mb-6">
          <div v-for="(q, idx) in questions" :key="idx" class="border-2 border-lightBrown rounded-lg p-4">
            <div class="flex justify-between items-start mb-2">
              <input
                v-model="q.question_text"
                placeholder="Question text"
                class="flex-1 px-3 py-2 border border-gray-300 rounded mr-2"
              />
              <button @click="removeQuestion(idx)" class="text-red-600 hover:text-red-800">
                ✕
              </button>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input v-model="q.option_a" placeholder="Option A" class="px-3 py-2 border border-gray-300 rounded" />
              <input v-model="q.option_b" placeholder="Option B" class="px-3 py-2 border border-gray-300 rounded" />
              <input v-model="q.option_c" placeholder="Option C" class="px-3 py-2 border border-gray-300 rounded" />
              <input v-model="q.option_d" placeholder="Option D" class="px-3 py-2 border border-gray-300 rounded" />
            </div>
            <select v-model="q.correct_option" class="mt-2 px-3 py-2 border border-gray-300 rounded">
              <option value="">Select correct answer</option>
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </div>
        </div>

        <button @click="addQuestion" class="btn bg-warmBrown text-white mb-4 mr-2">
          + Add Question
        </button>
        
        <button 
          @click="saveQuestionsAndStart" 
          :disabled="questions.length === 0 || !allQuestionsValid"
          class="btn btn-primary disabled:opacity-50"
        >
          Save & Start Match
        </button>

        <div class="mt-6">
          <h3 class="font-semibold mb-2">Waiting Players:</h3>
          <div class="flex flex-wrap gap-2">
            <span v-for="p in players" :key="p.id" class="px-3 py-1 bg-lightBrown rounded-full text-sm">
              {{ p.username }}
            </span>
          </div>
        </div>
      </div>

      <!-- Game Phase -->
      <div v-else class="space-y-4">
        <!-- Leaderboard Container -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-2xl font-bold mb-4 text-center text-darkRed">🏆 Leaderboard</h2>
          
          <!-- Top 3 -->
          <div class="grid grid-cols-3 gap-4 mb-6">
            <div v-for="(p, idx) in topThree" :key="p?.id || idx" 
                 class="text-center p-4 rounded-lg"
                 :class="idx === 0 ? 'bg-yellow-200 order-2' : idx === 1 ? 'bg-gray-200 order-1' : 'bg-orange-200 order-3'">
              <div class="text-4xl mb-2">{{ ['🥇', '🥈', '🥉'][idx] }}</div>
              <p class="font-bold text-lg">{{ p?.username || '-' }}</p>
              <p class="text-2xl font-bold text-darkRed">{{ p?.score || 0 }}</p>
              <span v-if="p?.role === 'JOKER'" class="inline-block bg-darkRed text-white px-2 py-1 rounded text-xs mt-1">
                JOKER
              </span>
            </div>
          </div>

          <!-- Rank 4-10 -->
          <div v-if="rankedPlayers.length > 3" class="space-y-2">
            <div v-for="(p, idx) in rankedPlayers.slice(3, 10)" :key="p.id"
                 class="flex justify-between items-center p-3 rounded-lg bg-lightBrown">
              <div class="flex items-center gap-3">
                <span class="font-bold text-lg">{{ idx + 4 }}.</span>
                <span class="font-semibold">{{ p.username }}</span>
                <span v-if="p.role === 'JOKER'" class="text-xs bg-darkRed text-white px-2 py-1 rounded">
                  JOKER
                </span>
                <span v-if="p.eliminated" class="text-xs bg-gray-500 text-white px-2 py-1 rounded">
                  ELIMINATED
                </span>
              </div>
              <span class="font-bold text-xl">{{ p.score }}</span>
            </div>
          </div>
        </div>

        <!-- Question Container -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-xl font-bold">Question {{ currentQuestionIndex + 1 }} / {{ totalQuestions }}</h2>
            <button 
              v-if="!questionActive"
              @click="startQuestion"
              :disabled="currentQuestionIndex >= totalQuestions"
              class="btn btn-primary disabled:opacity-50"
            >
              {{ currentQuestionIndex === 0 ? 'Start First Question' : 'Next Question' }}
            </button>
            <button 
              v-else
              @click="endQuestion"
              class="btn btn-secondary"
            >
              End Question ({{ timeLeft }}s)
            </button>
          </div>

          <div v-if="currentQuestion" class="border-2 border-warmBrown rounded-lg p-6">
            <h3 class="text-2xl font-bold mb-4">{{ currentQuestion.question_text }}</h3>
            <div class="grid grid-cols-2 gap-4">
              <div v-for="option in ['A', 'B', 'C', 'D']" :key="option"
                   class="p-4 rounded-lg"
                   :class="currentQuestion.correct_option === option ? 'bg-green-200 border-2 border-green-500' : 'bg-gray-100'">
                <span class="font-bold mr-2">{{ option }}.</span>
                <span>{{ currentQuestion[`option_${option.toLowerCase()}`] }}</span>
                <span v-if="currentQuestion.correct_option === option" class="ml-2 text-green-600 font-bold">✓</span>
              </div>
            </div>
          </div>

          <div v-if="showRoundResults" class="mt-4 p-4 bg-blue-50 rounded-lg">
            <h4 class="font-bold mb-2">Round Statistics:</h4>
            <p>Answers submitted: {{ answersCount }} / {{ activePlayers }}</p>
          </div>
        </div>

        <!-- Players Container -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-xl font-bold mb-4">Players Status</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            <div v-for="p in players" :key="p.id"
                 class="p-4 rounded-lg text-center transition-all duration-300"
                 :class="getPlayerCardClass(p)">
              <p class="font-semibold truncate">{{ p.username }}</p>
              <p class="text-2xl font-bold mt-1">{{ p.score }}</p>
              <div class="mt-2 space-y-1">
                <span v-if="p.role === 'JOKER'" class="block text-xs bg-darkRed text-white px-2 py-1 rounded">
                  JOKER
                </span>
                <span v-if="p.eliminated" class="block text-xs bg-gray-700 text-white px-2 py-1 rounded">
                  ELIMINATED
                </span>
                <span v-if="playerAnswered(p.id)" class="block text-xs bg-blue-500 text-white px-2 py-1 rounded">
                  ✓ Answered
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- End Match Button -->
        <div class="text-center">
          <button 
            v-if="currentQuestionIndex >= totalQuestions && !questionActive"
            @click="endMatch"
            class="btn btn-primary text-lg px-8"
          >
            End Match & Show Winner
          </button>
        </div>
      </div>

      <!-- Joker Vote Overlay -->
      <div v-if="showJokerVote" class="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-2xl p-8 max-w-2xl w-full text-center">
          <h2 class="text-4xl font-bold text-darkRed mb-4">⚠️ JOKER VOTE IN PROGRESS</h2>
          <p class="text-2xl mb-6">
            Voting to eliminate: <strong>{{ jokerVoteTarget?.username }}</strong>
          </p>
          <div class="mb-6">
            <div class="text-6xl font-bold text-darkRed">{{ voteTimeLeft }}s</div>
            <p class="text-gray-600 mt-2">Time remaining</p>
          </div>
          <p class="text-lg">Players are voting now...</p>
        </div>
      </div>

      <!-- Match End Overlay -->
      <div v-if="matchEnded" class="fixed inset-0 flex items-center justify-center z-50 p-4"
           :class="isJokerWin ? 'bg-black' : 'bg-gradient-to-br from-yellow-200 to-yellow-400'">
        <div class="text-center">
          <div v-if="isJokerWin" class="animate-pulse">
            <h1 class="text-7xl font-bold text-red-600 mb-4">
              🃏 JOKER MENANG! 🃏
            </h1>
            <p class="text-3xl text-white mb-8">
              Semua telah tertipu!
            </p>
          </div>
          <div v-else>
            <h1 class="text-7xl font-bold text-darkRed mb-4">
              🎉 {{ winner?.username }} WINS! 🎉
            </h1>
          </div>
          
          <div class="bg-white rounded-2xl p-8 max-w-2xl mx-auto">
            <h3 class="text-3xl font-bold mb-6">Final Standings</h3>
            <div class="space-y-3">
              <div
                v-for="(p, idx) in finalPlayers"
                :key="p.id"
                class="flex justify-between items-center p-4 rounded-lg text-lg"
                :class="idx === 0 ? 'bg-yellow-200' : idx === 1 ? 'bg-gray-200' : idx === 2 ? 'bg-orange-200' : 'bg-gray-100'"
              >
                <div class="flex items-center gap-3">
                  <span class="text-2xl">{{ ['🥇', '🥈', '🥉'][idx] || `${idx + 1}.` }}</span>
                  <span class="font-bold">{{ p.username }}</span>
                  <span v-if="p.role === 'JOKER'" class="text-sm bg-darkRed text-white px-3 py-1 rounded">
                    JOKER
                  </span>
                </div>
                <span class="text-2xl font-bold">{{ p.score }}</span>
              </div>
            </div>
          </div>

          <button @click="goHome" class="mt-8 btn btn-primary text-lg px-8">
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
  name: 'HostPage',
  setup() {
    const router = useRouter();
    const { connect, emit, on, off } = useSocket();

    const matchCode = ref(localStorage.getItem('matchCode') || '');
    const match = ref(null);
    const players = ref([]);
    const questions = ref([
      {
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: ''
      }
    ]);
    const matchStarted = ref(false);
    const currentQuestion = ref(null);
    const currentQuestionIndex = ref(0);
    const totalQuestions = ref(0);
    const questionActive = ref(false);
    const timeLeft = ref(20);
    const showRoundResults = ref(false);
    const currentAnswers = ref([]);
    const showJokerVote = ref(false);
    const jokerVoteTarget = ref(null);
    const voteTimeLeft = ref(12);
    const matchEnded = ref(false);
    const winner = ref(null);
    const isJokerWin = ref(false);
    const finalPlayers = ref([]);

    let questionTimer = null;
    let voteTimer = null;

    const allQuestionsValid = computed(() => {
      return questions.value.every(q =>
        q.question_text && q.option_a && q.option_b && q.option_c && q.option_d && q.correct_option
      );
    });

    const rankedPlayers = computed(() => {
      return [...players.value].sort((a, b) => b.score - a.score);
    });

    const topThree = computed(() => {
      const top = rankedPlayers.value.slice(0, 3);
      while (top.length < 3) {
        top.push(null);
      }
      return top;
    });

    const activePlayers = computed(() => {
      return players.value.filter(p => !p.eliminated).length;
    });

    const answersCount = computed(() => {
      return currentAnswers.value.length;
    });

    const addQuestion = () => {
      questions.value.push({
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: ''
      });
    };

    const removeQuestion = (index) => {
      if (questions.value.length > 1) {
        questions.value.splice(index, 1);
      }
    };

    const saveQuestionsAndStart = async () => {
      try {
        // Save questions
        const response = await fetch(`${BACKEND_URL}/match/${matchCode.value}/questions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questions: questions.value })
        });

        const data = await response.json();
        if (!data.success) {
          alert('Failed to save questions');
          return;
        }

        // Start match
        const startResponse = await fetch(`${BACKEND_URL}/match/${matchCode.value}/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });

        const startData = await startResponse.json();
        if (startData.success) {
          matchStarted.value = true;
          match.value = startData.match;
          players.value = startData.match.players;
          totalQuestions.value = startData.match.questions.length;
        }
      } catch (err) {
        console.error('Failed to start match:', err);
        alert('Error starting match');
      }
    };

    const startQuestion = () => {
      if (currentQuestionIndex.value >= totalQuestions.value) return;

      const question = match.value.questions[currentQuestionIndex.value];
      currentQuestion.value = question;
      questionActive.value = true;
      showRoundResults.value = false;
      currentAnswers.value = [];
      timeLeft.value = 20;

      emit('question_started', {
        matchCode: matchCode.value,
        question,
        index: currentQuestionIndex.value
      });

      startQuestionTimer();
    };

    const endQuestion = () => {
      questionActive.value = false;
      if (questionTimer) clearInterval(questionTimer);

      emit('end_question', {
        matchCode: matchCode.value,
        questionId: currentQuestion.value.id
      });

      showRoundResults.value = true;
      currentQuestionIndex.value++;
    };

    const endMatch = () => {
      emit('end_match', { matchCode: matchCode.value });
    };

    const startQuestionTimer = () => {
      if (questionTimer) clearInterval(questionTimer);
      
      questionTimer = setInterval(() => {
        timeLeft.value--;
        if (timeLeft.value <= 0) {
          clearInterval(questionTimer);
          endQuestion();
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
          emit('end_joker_vote', {
            matchCode: matchCode.value,
            targetId: jokerVoteTarget.value?.id
          });
        }
      }, 1000);
    };

    const getPlayerCardClass = (player) => {
      const classes = ['border-2'];
      
      if (player.eliminated) {
        classes.push('bg-gray-300 border-gray-500 opacity-60');
      } else if (player.role === 'JOKER') {
        classes.push('border-darkRed bg-red-50');
      } else {
        classes.push('border-warmBrown bg-lightBrown');
      }

      const answer = currentAnswers.value.find(a => a.playerId === player.id);
      if (answer?.is_correct) {
        classes.push('bg-green-200 border-green-500');
      }

      return classes.join(' ');
    };

    const playerAnswered = (playerId) => {
      return currentAnswers.value.some(a => a.playerId === playerId);
    };

    const loadMatchState = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/match/${matchCode.value}/state`);
        const data = await response.json();

        if (data.success) {
          match.value = data.match;
          players.value = data.match.players;
        }
      } catch (err) {
        console.error('Failed to load match state:', err);
      }
    };

    const goHome = () => {
      localStorage.clear();
      router.push('/');
    };

    onMounted(() => {
      if (!matchCode.value) {
        router.push('/');
        return;
      }

      const socket = connect();
      loadMatchState();

      emit('join_match', { matchCode: matchCode.value });

      on('player_joined', (data) => {
        players.value = data.players;
      });

      on('answer_submitted', (data) => {
        // Track answers
      });

      on('round_results', (data) => {
        players.value = data.players;
        currentAnswers.value = data.answers;
      });

      on('leaderboard_update', (data) => {
        players.value = data.players;
      });

      on('start_joker_vote', (data) => {
        showJokerVote.value = true;
        jokerVoteTarget.value = data.joker;
        startVoteTimer();
      });

      on('joker_eliminated', (data) => {
        showJokerVote.value = false;
        if (voteTimer) clearInterval(voteTimer);
        
        // Update player list
        const playerIndex = players.value.findIndex(p => p.id === data.joker.id);
        if (playerIndex !== -1) {
          players.value[playerIndex].eliminated = true;
        }
      });

      on('vote_failed', () => {
        showJokerVote.value = false;
        if (voteTimer) clearInterval(voteTimer);
      });

      on('match_end', (data) => {
        matchEnded.value = true;
        winner.value = data.winner;
        isJokerWin.value = data.isJokerWin;
        finalPlayers.value = data.players;
      });
    });

    onUnmounted(() => {
      off('player_joined');
      off('answer_submitted');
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
      players,
      questions,
      matchStarted,
      currentQuestion,
      currentQuestionIndex,
      totalQuestions,
      questionActive,
      timeLeft,
      showRoundResults,
      answersCount,
      activePlayers,
      allQuestionsValid,
      rankedPlayers,
      topThree,
      showJokerVote,
      jokerVoteTarget,
      voteTimeLeft,
      matchEnded,
      winner,
      isJokerWin,
      finalPlayers,
      addQuestion,
      removeQuestion,
      saveQuestionsAndStart,
      startQuestion,
      endQuestion,
      endMatch,
      getPlayerCardClass,
      playerAnswered,
      goHome
    };
  }
};
</script>