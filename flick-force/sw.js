// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-789a0c3c6f07.js');self.addEventListener('install',()=>self.skipWaiting());