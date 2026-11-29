// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-99b1a022ecf9.js');self.addEventListener('install',()=>self.skipWaiting());