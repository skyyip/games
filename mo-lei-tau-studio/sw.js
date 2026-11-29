// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-60f870037354.js');self.addEventListener('install',()=>self.skipWaiting());