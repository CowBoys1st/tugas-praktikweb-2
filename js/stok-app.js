document.addEventListener("DOMContentLoaded", function () {
  window.stokApp = new Vue({
    el: "#stok-app",
    data() {
      return {
        store: loadSittaData(),
        filterUpbjj: "",
        filterKategori: "",
        filterStatus: "all",
        sortBy: "default",
        showAddModal: false,
        showEditModal: false,
        editItem: null,
        newItem: {
          kode: "",
          judul: "",
          kategori: "MK Wajib",
          upbjj: "Jakarta",
          lokasiRak: "",
          qty: 0,
          safety: 0,
          harga: 0,
          catatanHTML: "",
        },
        editForm: {
          kode: "",
          judul: "",
          kategori: "MK Wajib",
          upbjj: "Jakarta",
          lokasiRak: "",
          qty: 0,
          safety: 0,
          harga: 0,
          catatanHTML: "",
        },
        validationMessage: "",
      };
    },
    computed: {
      formModel: {
        get() {
          return this.showEditModal ? this.editForm : this.newItem;
        },
        set(value) {
          if (this.showEditModal) {
            this.editForm = value;
          } else {
            this.newItem = value;
          }
        },
      },
      availableCategories() {
        if (!this.filterUpbjj) return [];
        const categories = this.store.stok
          .filter((item) => item.upbjj === this.filterUpbjj)
          .map((item) => item.kategori);
        return [...new Set(categories)];
      },
      filteredStok() {
        let list = [...this.store.stok];

        if (this.filterUpbjj) {
          list = list.filter((item) => item.upbjj === this.filterUpbjj);
        }

        if (this.filterKategori) {
          list = list.filter((item) => item.kategori === this.filterKategori);
        }

        if (this.filterStatus === "available") {
          list = list.filter((item) => item.qty >= item.safety && item.qty > 0);
        } else if (this.filterStatus === "menipis") {
          list = list.filter((item) => item.qty > 0 && item.qty < item.safety);
        } else if (this.filterStatus === "habis") {
          list = list.filter((item) => item.qty === 0);
        }

        if (this.sortBy === "judul") {
          list.sort((a, b) => a.judul.localeCompare(b.judul));
        } else if (this.sortBy === "qty") {
          list.sort((a, b) => b.qty - a.qty);
        } else if (this.sortBy === "harga") {
          list.sort((a, b) => b.harga - a.harga);
        }

        return list;
      },
    },
    methods: {
      saveStore() {
        saveSittaData(this.store);
      },
      resetFilters() {
        this.filterUpbjj = "";
        this.filterKategori = "";
        this.filterStatus = "all";
        this.sortBy = "default";
      },
      openAddModal() {
        this.resetNewItem();
        this.showAddModal = true;
      },
      closeAddModal() {
        this.showAddModal = false;
        this.validationMessage = "";
      },
      openEditModal(item) {
        this.editItem = item;
        this.editForm = JSON.parse(JSON.stringify(item));
        this.showEditModal = true;
        this.validationMessage = "";
      },
      closeEditModal() {
        this.showEditModal = false;
        this.editItem = null;
        this.validationMessage = "";
      },
      resetNewItem() {
        this.newItem = {
          kode: "",
          judul: "",
          kategori: this.store.kategoriList[0] || "",
          upbjj: this.store.upbjjList[0] || "",
          lokasiRak: "",
          qty: 0,
          safety: 0,
          harga: 0,
          catatanHTML: "",
        };
        this.validationMessage = "";
      },
      addItem() {
        if (!this.validateItem(this.newItem)) {
          return;
        }
        this.store.stok.push(JSON.parse(JSON.stringify(this.newItem)));
        this.saveStore();
        this.closeAddModal();
      },
      updateItem() {
        if (!this.validateItem(this.editForm, true)) {
          return;
        }
        Object.assign(this.editItem, JSON.parse(JSON.stringify(this.editForm)));
        this.saveStore();
        this.closeEditModal();
      },
      validateItem(item, isEdit = false) {
        if (
          !item.kode.trim() ||
          !item.judul.trim() ||
          !item.kategori ||
          !item.upbjj ||
          !item.lokasiRak.trim() ||
          item.qty === null ||
          item.qty < 0 ||
          item.safety === null ||
          item.harga === null
        ) {
          this.validationMessage =
            "Lengkapi semua field dan pastikan Qty tidak negatif.";
          return false;
        }

        if (!isEdit || (isEdit && item.kode !== this.editItem.kode)) {
          const duplicate = this.store.stok.find(
            (row) => row.kode === item.kode,
          );
          if (duplicate) {
            this.validationMessage = "Kode sudah dipakai. Gunakan kode unik.";
            return false;
          }
        }
        this.validationMessage = "";
        return true;
      },
      statusLabel(item) {
        if (item.qty === 0) return "Habis";
        if (item.qty < item.safety) return "Menipis";
        return "Tersedia";
      },
      statusClass(item) {
        if (item.qty === 0) return "badge-danger";
        if (item.qty < item.safety) return "badge-warning";
        return "badge-success";
      },
    },
    watch: {
      filterUpbjj() {
        this.filterKategori = "";
      },
      "newItem.qty"(value) {
        if (value < 0) {
          this.validationMessage = "Qty tidak boleh negatif.";
        } else if (this.validationMessage === "Qty tidak boleh negatif.") {
          this.validationMessage = "";
        }
      },
      "editForm.qty"(value) {
        if (value < 0) {
          this.validationMessage = "Qty tidak boleh negatif.";
        } else if (this.validationMessage === "Qty tidak boleh negatif.") {
          this.validationMessage = "";
        }
      },
    },
  });
});
