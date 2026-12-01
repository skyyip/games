// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e5158293b1b5.js');self.addEventListener('install',()=>self.skipWaiting());