// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4f7812ac01a8.js');self.addEventListener('install',()=>self.skipWaiting());