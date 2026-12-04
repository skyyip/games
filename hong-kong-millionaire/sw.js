// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-99cdebc7c36a.js');self.addEventListener('install',()=>self.skipWaiting());