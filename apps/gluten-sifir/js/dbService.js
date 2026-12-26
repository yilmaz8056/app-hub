// Optional Firestore Database Service (Local-First Safe Wrapper)
const dbService = {
  isReady() {
    return Boolean(window.firebaseEnabled && window.firebaseDb);
  },

  async getPlaces() {
    if (!this.isReady()) return [];
    try {
      const snap = await window.firebaseDb.collection('places').get();
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
      console.warn('Places fetch skipped:', e && e.message);
      return [];
    }
  },

  async getRecipes() {
    if (!this.isReady()) return [];
    try {
      const snap = await window.firebaseDb.collection('recipes').get();
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
      console.warn('Recipes fetch skipped:', e && e.message);
      return [];
    }
  },

  async getProducts() {
    if (!this.isReady()) return [];
    try {
      const snap = await window.firebaseDb.collection('products').get();
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
      console.warn('Products fetch skipped:', e && e.message);
      return [];
    }
  },

  async getUserFavorites(userId) {
    if (!this.isReady() || !userId) return [];
    try {
      const snap = await window.firebaseDb.collection('favorites')
        .where('user_id', '==', userId)
        .get();
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
      console.warn('Favorites fetch skipped:', e && e.message);
      return [];
    }
  },

  async addFavorite(userId, itemId, type) {
    if (!this.isReady() || !userId) return null;
    try {
      const ref = await window.firebaseDb.collection('favorites').add({
        user_id: userId,
        item_id: itemId,
        type,
        created_at: new Date().toISOString()
      });
      return ref.id;
    } catch (e) {
      console.warn('Favorite write skipped:', e && e.message);
      return null;
    }
  },

  async seedCollection(collectionName, dataArray) {
    if (!this.isReady() || !Array.isArray(dataArray)) return;
    try {
      for (const item of dataArray) {
        const itemId = item.id ? String(item.id) : window.firebaseDb.collection(collectionName).doc().id;
        await window.firebaseDb.collection(collectionName).doc(itemId).set(item);
      }
    } catch (e) {
      console.warn(`Seed ${collectionName} skipped:`, e && e.message);
    }
  }
};

window.dbService = dbService;
