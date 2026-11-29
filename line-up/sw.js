// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-19d9523b36e7.js');self.addEventListener('install',()=>self.skipWaiting());