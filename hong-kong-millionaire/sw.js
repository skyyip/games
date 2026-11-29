// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3e75464ce737.js');self.addEventListener('install',()=>self.skipWaiting());