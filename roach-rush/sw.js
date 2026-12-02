// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9e7b5a9af4e6.js');self.addEventListener('install',()=>self.skipWaiting());