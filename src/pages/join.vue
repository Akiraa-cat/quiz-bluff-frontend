<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <div class="max-w-md w-full">
      <div class="bg-white rounded-2xl shadow-xl p-8">
        <h1 class="text-4xl font-bold text-darkRed text-center mb-8">
          Quiz Bluff
        </h1>
        
        <div class="space-y-6">
          <!-- Join Match -->
          <div v-if="!showCreateMatch">
            <h2 class="text-2xl font-semibold mb-4 text-center">Join Match</h2>
            <div class="space-y-4">
              <input
                v-model="username"
                type="text"
                placeholder="Your Name"
                class="w-full px-4 py-3 border-2 border-lightBrown rounded-lg focus:outline-none focus:border-warmBrown"
              />
              <input
                v-model="matchCode"
                type="text"
                placeholder="Match Code"
                class="w-full px-4 py-3 border-2 border-lightBrown rounded-lg focus:outline-none focus:border-warmBrown uppercase"
                @input="matchCode = matchCode.toUpperCase()"
              />
              <button
                @click="joinMatch"
                :disabled="!username || !matchCode"
                class="btn btn-primary w-full disabled:opacity-50"
              >
                Join Game
              </button>
            </div>
            
            <div class="mt-6 text-center">
              <button
                @click="showCreateMatch = true"
                class="text-warmBrown hover:text-darkRed font-semibold"
              >
                Or create a new match
              </button>
            </div>
          </div>

          <!-- Create Match -->
          <div v-else>
            <h2 class="text-2xl font-semibold mb-4 text-center">Create Match</h2>
            <div class="space-y-4">
              <input
                v-model="hostName"
                type="text"
                placeholder="Your Name (Host)"
                class="w-full px-4 py-3 border-2 border-lightBrown rounded-lg focus:outline-none focus:border-warmBrown"
              />
              <input
                v-model="quizTitle"
                type="text"
                placeholder="Quiz Title"
                class="w-full px-4 py-3 border-2 border-lightBrown rounded-lg focus:outline-none focus:border-warmBrown"
              />
              <div>
                <label class="block text-sm font-semibold mb-2">Number of Jokers (1-4)</label>
                <input
                  v-model.number="jokerCount"
                  type="number"
                  min="1"
                  max="4"
                  class="w-full px-4 py-3 border-2 border-lightBrown rounded-lg focus:outline-none focus:border-warmBrown"
                />
              </div>
              <button
                @click="createMatch"
                :disabled="!hostName || !quizTitle"
                class="btn btn-primary w-full disabled:opacity-50"
              >
                Create Match
              </button>
            </div>
            
            <div class="mt-6 text-center">
              <button
                @click="showCreateMatch = false"
                class="text-warmBrown hover:text-darkRed font-semibold"
              >
                Back to join
              </button>
            </div>
          </div>
        </div>

        <div v-if="error" class="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
          {{ error }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

export default {
  name: 'JoinPage',
  setup() {
    const router = useRouter();
    const showCreateMatch = ref(false);
    const username = ref('');
    const matchCode = ref('');
    const hostName = ref('');
    const quizTitle = ref('');
    const jokerCount = ref(1);
    const error = ref('');

    const joinMatch = async () => {
      error.value = '';
      try {
        const response = await fetch(`${BACKEND_URL}/match/${matchCode.value}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: username.value })
        });

        const data = await response.json();

        if (data.success) {
          localStorage.setItem('playerId', data.player.id);
          localStorage.setItem('matchCode', matchCode.value);
          localStorage.setItem('username', username.value);
          router.push('/play');
        } else {
          error.value = data.error || 'Failed to join match';
        }
      } catch (err) {
        error.value = 'Connection error. Please try again.';
        console.error(err);
      }
    };

    const createMatch = async () => {
      error.value = '';
      try {
        const response = await fetch(`${BACKEND_URL}/match/create`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            quizTitle: quizTitle.value,
            hostName: hostName.value,
            joker_count: jokerCount.value
          })
        });

        const data = await response.json();

        if (data.success) {
          localStorage.setItem('matchCode', data.match.code);
          localStorage.setItem('hostName', hostName.value);
          localStorage.setItem('isHost', 'true');
          router.push('/host');
        } else {
          error.value = data.error || 'Failed to create match';
        }
      } catch (err) {
        error.value = 'Connection error. Please try again.';
        console.error(err);
      }
    };

    return {
      showCreateMatch,
      username,
      matchCode,
      hostName,
      quizTitle,
      jokerCount,
      error,
      joinMatch,
      createMatch
    };
  }
};
</script>