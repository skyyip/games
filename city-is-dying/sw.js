// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5b3cee389e1a.js');self.addEventListener('install',()=>self.skipWaiting());