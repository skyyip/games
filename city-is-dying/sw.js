// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-93a881a79c94.js');self.addEventListener('install',()=>self.skipWaiting());