// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-30188f23fca5.js');self.addEventListener('install',()=>self.skipWaiting());