// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-708250e9019b.js');self.addEventListener('install',()=>self.skipWaiting());