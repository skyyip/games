// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8c7d5289a6c7.js');self.addEventListener('install',()=>self.skipWaiting());