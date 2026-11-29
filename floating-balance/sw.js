// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7c5925e4c6e2.js');self.addEventListener('install',()=>self.skipWaiting());