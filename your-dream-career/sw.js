// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-25066fe7206b.js');self.addEventListener('install',()=>self.skipWaiting());