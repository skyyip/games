// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-86a53186586b.js');self.addEventListener('install',()=>self.skipWaiting());