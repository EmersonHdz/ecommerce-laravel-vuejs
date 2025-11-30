<template>
    <div class="flex items-center justify-between mb-3">
      <h1 class="text-3xl font-semibold">Orders</h1>
    </div>
    <OrdersTable  @clickView="showOrder"/>
  </template>

  <script setup>
  import OrdersTable from "./OrdersTable.vue";

  function showOrder(p) {

  }
  </script>

  <style scoped>

  </style>
