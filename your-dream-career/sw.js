// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-25981b3965e4.js');self.addEventListener('install',()=>self.skipWaiting());