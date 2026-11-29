// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0a0bb88e6f30.js');self.addEventListener('install',()=>self.skipWaiting());