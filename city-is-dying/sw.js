// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3ae2ed02b207.js');self.addEventListener('install',()=>self.skipWaiting());