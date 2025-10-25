<template>
  <div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-cream via-lightBrown to-warmBrown">
    <div class="max-w-4xl w-full text-center">
      <!-- Logo / Title -->
      <div class="mb-12">
        <h1 class="text-7xl font-bold text-darkRed mb-4 drop-shadow-lg">
          🃏 Quiz Bluff
        </h1>
        <p class="text-2xl text-gray-700 font-semibold">
          Can you spot the Joker before it's too late?
        </p>
      </div>

      <!-- Features -->
      <div class="grid md:grid-cols-3 gap-6 mb-12">
        <div class="bg-white rounded-xl p-6 shadow-lg">
          <div class="text-4xl mb-3">⚡</div>
          <h3 class="font-bold text-lg mb-2">Realtime Multiplayer</h3>
          <p class="text-gray-600 text-sm">Play with friends in real-time</p>
        </div>
        <div class="bg-white rounded-xl p-6 shadow-lg">
          <div class="text-4xl mb-3">🎭</div>
          <h3 class="font-bold text-lg mb-2">Bluff Mechanic</h3>
          <p class="text-gray-600 text-sm">Hidden Jokers earn bonus points</p>
        </div>
        <div class="bg-white rounded-xl p-6 shadow-lg">
          <div class="text-4xl mb-3">🗳️</div>
          <h3 class="font-bold text-lg mb-2">Vote to Eliminate</h3>
          <p class="text-gray-600 text-sm">Catch the Joker before they win</p>
        </div>
      </div>

      <!-- CTA Buttons -->
      <div class="space-y-4">
        <button
          @click="goToJoin"
          class="btn btn-primary text-xl px-12 py-4 w-full md:w-auto shadow-xl hover:scale-105 transform transition"
        >
          Start Playing →
        </button>
        
        <div class="text-gray-600">
          <p>Quick, fun, and free to play!</p>
        </div>
      </div>

      <!-- Footer -->
      <div class="mt-16 text-gray-500 text-sm">
        <p>Built with Vue 3 + Socket.io + PostgreSQL</p>
      </div>
    </div>
  </div>
</template>

<script>
import { useRouter } from 'vue-router';

export default {
  name: 'IndexPage',
  setup() {
    const router = useRouter();

    const goToJoin = () => {
      router.push('/join');
    };

    return {
      goToJoin
    };
  }
};
</script>