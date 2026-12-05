// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-98fc83d1f9ea.js');self.addEventListener('install',()=>self.skipWaiting());