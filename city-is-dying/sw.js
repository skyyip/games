// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8acc25d1b2e8.js');self.addEventListener('install',()=>self.skipWaiting());