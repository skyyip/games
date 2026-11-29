// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-590a7b1dfd50.js');self.addEventListener('install',()=>self.skipWaiting());