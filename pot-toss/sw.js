// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2eb0a2959dda.js');self.addEventListener('install',()=>self.skipWaiting());