// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bb509fdeede3.js');self.addEventListener('install',()=>self.skipWaiting());