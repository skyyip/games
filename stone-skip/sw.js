// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7f507be370a4.js');self.addEventListener('install',()=>self.skipWaiting());