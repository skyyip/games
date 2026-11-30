// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-c55fbb90edca.js');self.addEventListener('install',()=>self.skipWaiting());