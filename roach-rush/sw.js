// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0468202a8c84.js');self.addEventListener('install',()=>self.skipWaiting());