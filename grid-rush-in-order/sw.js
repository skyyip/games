// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-90e7d219e083.js');self.addEventListener('install',()=>self.skipWaiting());