<template>
  <div class="chat-container">
    <div class="chat-header">
      <v-avatar size="40" class="me-3">
        <v-img src="https://images.unsplash.com/photo-1577563908411-50cb98976fea?q=80&w=200&auto=format&fit=crop" alt="Group Avatar"></v-img>
      </v-avatar>
      <div class="header-info">
        <h3 class="group-name">Global Chat</h3>
        <span class="group-status">
          {{ participantsCount }} participants
        </span>
      </div>
      
      <v-spacer></v-spacer>
      <span 
        v-if="hasNameSet" 
        class="edit-name-text"
        @click="editName"
      >
        Edit Name
      </span>
    </div>

    <div class="chat-messages" ref="messagesContainer">
      <template v-for="group in groupedMessages" :key="group.dateString">
        <!-- Date Divider -->
        <div class="date-divider">
          <span class="date-badge">{{ group.dateString }}</span>
        </div>

        <div 
          v-for="msg in group.messages" 
          :key="msg.id" 
          class="message-wrapper"
          :class="{ 'message-own': isOwnMessage(msg) }"
        >
          <div v-if="!isOwnMessage(msg)" class="message-sender">
            {{ msg.name || 'Anonymous' }}
          </div>
          <div class="message-bubble" :class="{ 'bubble-own': isOwnMessage(msg), 'bubble-other': !isOwnMessage(msg) }">
            <span class="message-text">{{ msg.message }}</span>
            <span class="message-time">{{ formatTime(msg.timestamp || msg.createdAt) }}</span>
          </div>
        </div>
      </template>
    </div>

    <div class="chat-input-area">
      <v-form v-if="hasNameSet" @submit.prevent="sendMessage" class="d-flex w-100 align-center">
        <!-- Message input if name is set -->
        <v-text-field
          v-model="newMessage"
          placeholder="Type a message..."
          variant="solo"
          density="compact"
          hide-details
          class="me-2 message-input"
          autocomplete="off"
        ></v-text-field>

        <v-btn 
          icon="mdi-send" 
          color="#128C7E" 
          class="send-btn text-white" 
          type="submit" 
          :disabled="!newMessage.trim()"
          elevation="0"
        ></v-btn>
      </v-form>
      <div v-else class="d-flex w-100 justify-center align-center join-chat-area">
        <v-btn color="#008069" variant="flat" class="text-white rounded-pill px-6" @click="openNameDialog">
          Join Chat to Message
        </v-btn>
      </div>
    </div>

    <!-- Name Setup Modal -->
    <v-dialog v-model="showNameDialog" max-width="400" persistent>
      <v-card class="name-dialog-card rounded-xl">
        <v-card-title class="dialog-title text-center pt-6 pb-2 font-weight-bold">
          {{ hasNameSet ? 'Edit Name' : 'Welcome to Global Chat' }}
        </v-card-title>
        <v-card-text class="pb-2 text-center text-body-2 text-medium-emphasis">
          {{ hasNameSet ? 'Update your display name in the chat' : 'Please enter your name to join the conversation' }}
        </v-card-text>
        <v-card-text>
          <v-text-field
            v-model="tempUserName"
            label="Your Name"
            placeholder="e.g. John Doe"
            variant="outlined"
            density="comfortable"
            color="#008069"
            @keyup.enter="confirmName"
            autofocus
            hide-details="auto"
          ></v-text-field>
        </v-card-text>
        <v-card-actions class="px-6 pb-6 pt-0 justify-center">
          <v-btn 
            variant="text" 
            color="grey" 
            @click="closeNameDialog"
          >
            Cancel
          </v-btn>
          <v-btn 
            color="#008069" 
            variant="flat" 
            class="text-white px-6 rounded-pill"
            :disabled="tempUserName.trim().length < 2"
            @click="confirmName"
          >
            {{ hasNameSet ? 'Save Changes' : 'Join Chat' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed, watch } from 'vue';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  limitToLast
} from 'firebase/firestore';

const props = defineProps({
  windowData: {
    type: Object,
    required: true
  }
});

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const validateConfig = (config) => {
  const required = ['apiKey', 'authDomain', 'projectId', 'messagingSenderId', 'appId'];
  return required.every(key => config[key] && config[key] !== 'undefined');
};

let app, db;
try {
  if (validateConfig(firebaseConfig)) {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  }
} catch (error) {
  console.error("Firebase initialization error:", error);
}

const messages = ref([]);
const messagesContainer = ref(null);
const newMessage = ref('');
const userName = ref('');
const tempUserName = ref('');
const hasNameSet = ref(false);
const showNameDialog = ref(false);
const currentUserId = ref('');
let unsubscribe = null;

const participantsCount = computed(() => {
  const uniqueNames = new Set(messages.value.map(m => m.name));
  return Math.max(uniqueNames.size, 1);
});

const groupedMessages = computed(() => {
  const groups = {};
  
  messages.value.forEach(msg => {
    let dateObj;
    if (msg.timestamp && msg.timestamp.toDate) {
      dateObj = msg.timestamp.toDate();
    } else if (msg.timestamp) {
      dateObj = new Date(msg.timestamp);
    } else if (msg.createdAt) {
      dateObj = new Date(msg.createdAt);
    } else {
      dateObj = new Date(); // fallback
    }
    
    // Create a date string to use as a key
    const dateKey = dateObj.toLocaleDateString(); 
    
    // For human readable format (Today, Yesterday, Date)
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    let displayDate = '';
    if (dateObj.toDateString() === today.toDateString()) {
      displayDate = 'Today';
    } else if (dateObj.toDateString() === yesterday.toDateString()) {
      displayDate = 'Yesterday';
    } else {
      displayDate = dateObj.toLocaleDateString(undefined, {
        year: 'numeric', 
        month: 'long', 
        day: 'numeric'
      });
    }

    if (!groups[dateKey]) {
      groups[dateKey] = {
        dateString: displayDate,
        dateValue: dateObj,
        messages: []
      };
    }
    groups[dateKey].messages.push(msg);
  });
  
  return Object.values(groups).sort((a, b) => a.dateValue - b.dateValue);
});

onMounted(() => {
  // Try to load user data from local storage
  const savedName = localStorage.getItem('chat_username');
  let savedId = localStorage.getItem('chat_userid');
  
  if (!savedId) {
    savedId = 'user_' + Math.random().toString(36).substring(2, 9);
    localStorage.setItem('chat_userid', savedId);
  }
  currentUserId.value = savedId;

  if (savedName) {
    userName.value = savedName;
    hasNameSet.value = true;
  } else if (props.windowData.isOpen) {
    // Show modal automatically for new users after a tiny delay if window is open
    setTimeout(() => {
      openNameDialog();
    }, 300);
  }

  watch(() => props.windowData.isOpen, (isOpen) => {
    if (isOpen && !hasNameSet.value) {
      openNameDialog();
    }
  });

  if (db) {
    const q = query(
      collection(db, 'comments'), 
      orderBy('timestamp', 'asc'),
      limitToLast(100)
    );
    
    unsubscribe = onSnapshot(q, (querySnapshot) => {
      messages.value = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      scrollToBottom();
    }, (error) => {
      console.error("Error loading chat messages:", error);
    });
  }
});

onUnmounted(() => {
  if (unsubscribe) unsubscribe();
});

const openNameDialog = () => {
  tempUserName.value = userName.value || '';
  showNameDialog.value = true;
};

const closeNameDialog = () => {
  showNameDialog.value = false;
};

const confirmName = () => {
  if (tempUserName.value.trim().length >= 2) {
    userName.value = tempUserName.value.trim();
    hasNameSet.value = true;
    localStorage.setItem('chat_username', userName.value);
    showNameDialog.value = false;
  }
};

const editName = () => {
  openNameDialog();
};

const isOwnMessage = (msg) => {
  return msg.userId === currentUserId.value || (msg.name && userName.value && msg.name.trim() === userName.value.trim());
};

const formatTime = (timestamp) => {
  if (!timestamp) return '';
  
  let date;
  if (timestamp.toDate) {
    date = timestamp.toDate();
  } else {
    date = new Date(timestamp);
  }
  
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  });
};

const sendMessage = async () => {
  if (!newMessage.value.trim() || !hasNameSet.value || !db) return;
  
  const msgText = newMessage.value.trim();
  newMessage.value = ''; // clear input immediately for better UX
  
  try {
    await addDoc(collection(db, 'comments'), {
      name: userName.value.trim(),
      userId: currentUserId.value,
      message: msgText,
      timestamp: serverTimestamp(),
      createdAt: new Date().toISOString()
    });
    scrollToBottom();
  } catch (error) {
    console.error("Error sending message: ", error);
  }
};
</script>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: #efeae2;
  font-family: 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  overflow: hidden;
}

/* Header */
.chat-header {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background-color: #008069;
  color: white;
  z-index: 2;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.header-info {
  display: flex;
  flex-direction: column;
}

.group-name {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.2;
}

.group-status {
  font-size: 13px;
  opacity: 0.8;
}

.edit-name-text {
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  opacity: 0.9;
  text-decoration: underline;
  transition: opacity 0.2s;
  margin-left: 10px;
}

.edit-name-text:hover {
  opacity: 1;
}

/* Date Divider */
.date-divider {
  display: flex;
  justify-content: center;
  margin: 10px 0 14px 0;
  width: 100%;
}

.date-badge {
  background-color: #ffffff;
  color: #54656f;
  font-size: 12.5px;
  padding: 5px 12px;
  border-radius: 8px;
  box-shadow: 0 1px 0.5px rgba(11, 20, 26, 0.13);
}

/* Messages Area */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px 5%;
  background-image: url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png');
  background-repeat: repeat;
  background-color: #efeae2;
  background-blend-mode: multiply;
  display: flex;
  flex-direction: column;
}

.message-wrapper {
  display: flex;
  flex-direction: column;
  margin-bottom: 8px;
  max-width: 85%;
  align-self: flex-start;
}

.message-own {
  align-self: flex-end;
}

.message-sender {
  font-size: 12.5px;
  font-weight: 500;
  color: #128C7E;
  margin-bottom: 2px;
  margin-left: 8px;
}

.message-bubble {
  position: relative;
  padding: 6px 7px 20px 9px;
  border-radius: 7.5px;
  box-shadow: 0 1px 0.5px rgba(11, 20, 26, 0.13);
  display: flex;
  flex-direction: column;
  min-width: 80px;
}

.bubble-other {
  background-color: #ffffff;
  border-top-left-radius: 0;
}

.bubble-own {
  background-color: #d9fdd3;
  border-top-right-radius: 0;
}

/* Small tails for bubbles */
.bubble-other::before {
  content: '';
  position: absolute;
  top: 0;
  left: -8px;
  width: 0;
  height: 0;
  border-top: 8px solid #ffffff;
  border-left: 8px solid transparent;
}

.bubble-own::before {
  content: '';
  position: absolute;
  top: 0;
  right: -8px;
  width: 0;
  height: 0;
  border-top: 8px solid #d9fdd3;
  border-right: 8px solid transparent;
}

.message-text {
  font-size: 14.2px;
  line-height: 19px;
  color: #111b21;
  word-wrap: break-word;
  padding-right: 35px; /* Space for time next to text if short */
}

.message-time {
  font-size: 11px;
  color: #667781;
  position: absolute;
  bottom: 4px;
  right: 7px;
}

/* Input Area */
.chat-input-area {
  padding: 10px;
  background-color: #f0f2f5;
  display: flex;
  align-items: center;
}

.message-input :deep(.v-field__input) {
  padding-top: 8px;
  padding-bottom: 8px;
  background-color: white !important;
  border-radius: 20px;
  padding-left: 16px;
}

.message-input :deep(.v-field__outline) {
  display: none;
}

.join-chat-area {
  padding: 4px 0;
}

/* Dialog Styles */
.name-dialog-card {
  background-color: #ffffff;
}

.send-btn {
  border-radius: 50% !important;
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
  flex-shrink: 0;
  background-color: #00a884 !important;
  margin-left: 8px; /* Extra margin to prevent overlapping */
}

/* Dark Theme Support */
:global(body.dark-theme) .chat-container {
  background-color: #0b141a;
}
:global(body.dark-theme) .chat-header {
  background-color: #202c33;
}
:global(body.dark-theme) .chat-messages {
  background-color: #0b141a;
  background-image: url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png');
  opacity: 0.9;
}
:global(body.dark-theme) .bubble-other {
  background-color: #202c33;
}
:global(body.dark-theme) .bubble-other::before {
  border-top-color: #202c33;
}
:global(body.dark-theme) .bubble-own {
  background-color: #005c4b;
}
:global(body.dark-theme) .bubble-own::before {
  border-top-color: #005c4b;
}
:global(body.dark-theme) .message-text {
  color: #e9edef;
}
:global(body.dark-theme) .message-time {
  color: #8696a0;
}
:global(body.dark-theme) .message-sender {
  color: #53bdeb;
}
:global(body.dark-theme) .date-badge {
  background-color: #182229;
  color: #8696a0;
  box-shadow: 0 1px 0.5px rgba(0, 0, 0, 0.5);
}
:global(body.dark-theme) .chat-input-area {
  background-color: #202c33;
}
:global(body.dark-theme) .message-input :deep(.v-field__input) {
  background-color: #2a3942 !important;
  color: #d1d7db !important;
}
:global(body.dark-theme) .name-dialog-card {
  background-color: #202c33;
  color: #e9edef;
}
</style>
