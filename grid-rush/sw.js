// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1c32b6e71f15.js');self.addEventListener('install',()=>self.skipWaiting());