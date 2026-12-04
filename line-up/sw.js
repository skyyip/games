// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-921495c52d30.js');self.addEventListener('install',()=>self.skipWaiting());