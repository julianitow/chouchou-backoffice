<template>
  <div class="card">
    <div class="card-content">
      <div class="content">
        <h2 class="title is-4">Nombre de visite</h2>

        <!-- Date Range Selectors -->
        <div class="field is-horizontal">
          <div class="field-body">
            <div class="field">
              <label class="label">Depuis le</label>
              <div class="control">
                <input type="date" class="input" v-model="fromDate" :max="maxDate" />
              </div>
            </div>

            <div class="field">
              <label class="label">Jusqu'au</label>
              <div class="control">
                <input type="date" class="input" v-model="toDate" :min="minDate" :max="maxDate" />
              </div>
            </div>
          </div>
        </div>

        <!-- Chart Container -->
        <div>
          <canvas id="chart"></canvas>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, shallowRef } from 'vue';
import Chart from 'chart.js/auto';
import { _GoogleAPIService } from '@/services/google';

export default defineComponent({
  data() {
    const today = new Date();
    const fromDate = new Date();
    fromDate.setMonth(today.getMonth() - 3);
    fromDate.setDate(1);

    return {
      rawFromDate: fromDate, // Garde les dates comme objets Date
      rawToDate: today,
      minDate: fromDate.toISOString().split('T')[0], // Format YYYY-MM-DD
      maxDate: today.toISOString().split('T')[0],
      chart: {} as any,
      searchStats: {} as any,
    };
  },
  computed: {
    fromDate: {
      get() {
        return this.rawFromDate.toISOString().split('T')[0];
      },
      set(value: string) {
        this.rawFromDate = new Date(value);
        this.fetchData();
      },
    },
    toDate: {
      get() {
        return this.rawToDate.toISOString().split('T')[0];
      },
      set(value: string) {
        this.rawToDate = new Date(value);
        this.fetchData();
      },
    },
  },
  mounted() {
    this.fetchData();
    this.createChart();
  },
  methods: {
    createChart() {
      const ctx = (document.getElementById('chart') as HTMLCanvasElement).getContext('2d');
      this.chart = shallowRef(new Chart(ctx!, {
        type: 'line',
        data: {
          labels: [],
          datasets: [
            {
              label: 'Nombre de click',
              data: [],
              borderColor: '#2c3e50', // Bulma's primary color
              backgroundColor: 'rgba(149, 165, 166, 0.2)',
              fill: true,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              title: {
                display: false,
                text: 'Date',
              },
            },
            y: {
              title: {
                display: true,
                text: 'click',
              },
            },
          },
        },
      }));
      this.updateChart();
    },
    updateChart() {
      this.chart.data.labels = this.searchStats.labels;
      this.chart.data.datasets[0].data = this.searchStats.clicks;
      this.chart.update();
    },
    formatData(data: any): { labels: string[], clicks: number[], positions: number[] } {
      const formattedData = {
        labels: [] as string[],
        clicks: [] as number[],
        positions: [] as number[],
      }
      for (const row of data) {
        const dateWoYear = `${row.keys[0].split('-')[1]}/${row.keys[0].split('-')[2]}`
        formattedData.labels.push(dateWoYear);
        formattedData.clicks.push(row.clicks);
        formattedData.positions.push(row.position);
      }
      return formattedData;
    },
    async fetchData() {
      const data = await _GoogleAPIService.fetchQueriesStats(
        this.rawFromDate,
        this.rawToDate
      );
      this.searchStats = this.formatData(data);
      this.updateChart();
    },
  },
});
</script>
