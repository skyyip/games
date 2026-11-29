// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-599c29d9ee62.js');self.addEventListener('install',()=>self.skipWaiting());