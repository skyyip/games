// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-07660fa9bdf2.js');self.addEventListener('install',()=>self.skipWaiting());