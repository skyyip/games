// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5a428eee3139.js');self.addEventListener('install',()=>self.skipWaiting());