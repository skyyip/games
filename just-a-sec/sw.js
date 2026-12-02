// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-99aeb52b4cbe.js');self.addEventListener('install',()=>self.skipWaiting());