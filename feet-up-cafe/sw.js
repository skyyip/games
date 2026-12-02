// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-343ed8c10d32.js');self.addEventListener('install',()=>self.skipWaiting());