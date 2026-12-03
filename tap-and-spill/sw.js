// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6830c80d15cd.js');self.addEventListener('install',()=>self.skipWaiting());