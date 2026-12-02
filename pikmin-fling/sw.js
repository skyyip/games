// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ce4380c6f4b2.js');self.addEventListener('install',()=>self.skipWaiting());