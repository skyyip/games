// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7d77606d45f6.js');self.addEventListener('install',()=>self.skipWaiting());