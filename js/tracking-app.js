const trackingApp = new Vue({
  el: '#app',
  data() {
    return {
      store: loadSittaData(),
      searchCode: '',
      searchResult: null,
      message: '',
      showAddModal: false,
      newTracking: {
        do: '',
        nim: '',
        nama: '',
        ekspedisi: 'JNE',
        paket: '',
        tanggalKirim: '',
        total: 0,
        status: 'Dalam Perjalanan',
        perjalanan: [],
      },
      ekspedisiList: ['JNE', 'TIKI', 'J&T', 'POS Indonesia'],
    };
  },
  computed: {
    paketDetail() {
      return this.store.paket.find((item) => item.kode === this.newTracking.paket) || null;
    },
    progressWidth() {
      if (!this.searchResult) return 0;
      if (this.searchResult.status === 'Dalam Perjalanan') return 60;
      if (this.searchResult.status === 'Dikirim') return 100;
      return 40;
    },
    statusBadgeClass() {
      if (!this.searchResult) return 'badge-secondary';
      if (this.searchResult.status === 'Dalam Perjalanan') return 'badge-warning';
      if (this.searchResult.status === 'Dikirim') return 'badge-success';
      return 'badge-secondary';
    },
    recentOrders() {
      return [...this.store.tracking]
        .sort((a, b) => b.do.localeCompare(a.do))
        .slice(0, 4);
    },
  },
  methods: {
    generateDoNumber() {
      const year = new Date().getFullYear();
      const existing = this.store.tracking.filter((item) => item.do.startsWith(`DO${year}`)).length;
      return `DO${year}-${String(existing + 1).padStart(3, '0')}`;
    },
    openAddModal() {
      this.resetForm();
      this.newTracking.do = this.generateDoNumber();
      this.showAddModal = true;
    },
    closeAddModal() {
      this.showAddModal = false;
      this.message = '';
    },
    resetForm() {
      this.newTracking = {
        do: '',
        nim: '',
        nama: '',
        ekspedisi: 'JNE',
        paket: '',
        tanggalKirim: '',
        total: 0,
        status: 'Dalam Perjalanan',
        perjalanan: [],
      };
      this.message = '';
    },
    saveTracking() {
      if (
        !this.newTracking.nim.trim() ||
        !this.newTracking.nama.trim() ||
        !this.newTracking.ekspedisi ||
        !this.newTracking.paket ||
        !this.newTracking.tanggalKirim
      ) {
        this.message = 'Lengkapi semua field DO sebelum menyimpan.';
        return;
      }

      if (!this.paketDetail) {
        this.message = 'Pilih paket bahan ajar terlebih dahulu.';
        return;
      }

      const newOrder = {
        do: this.newTracking.do,
        nim: this.newTracking.nim,
        nama: this.newTracking.nama,
        ekspedisi: this.newTracking.ekspedisi,
        paket: this.newTracking.paket,
        tanggalKirim: this.newTracking.tanggalKirim,
        total: this.paketDetail.harga,
        status: this.newTracking.status,
        perjalanan: [
          {
            waktu: `${this.newTracking.tanggalKirim} 09:00`,
            keterangan: 'Order diterima di gudang',
          },
          {
            waktu: `${this.newTracking.tanggalKirim} 14:00`,
            keterangan: `Dikirim dengan ${this.newTracking.ekspedisi}`,
          },
        ],
      };

      this.store.tracking.push(newOrder);
      saveSittaData(this.store);
      this.searchResult = newOrder;
      this.closeAddModal();
    },
    searchOrder() {
      const code = this.searchCode.trim();
      if (!code) {
        this.message = 'Masukkan nomor DO untuk mencari.';
        this.searchResult = null;
        return;
      }

      const found = this.store.tracking.find((item) => item.do === code);
      if (!found) {
        this.searchResult = null;
        this.message = 'Data nomor DO tidak ditemukan.';
      } else {
        this.searchResult = found;
        this.message = '';
      }
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
      }).format(value);
    },
    getTrackingStatusClass(status) {
      if (status === 'Dalam Perjalanan') return 'badge-warning';
      if (status === 'Dikirim') return 'badge-success';
      return 'badge-secondary';
    },
  },
  watch: {
    'newTracking.paket'(value) {
      const paket = this.store.paket.find((item) => item.kode === value);
      this.newTracking.total = paket ? paket.harga : 0;
    },
    searchCode(value) {
      if (!value) {
        this.searchResult = null;
        this.message = '';
      }
    },
  },
});
