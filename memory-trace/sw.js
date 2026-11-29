// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-952968236349.js');self.addEventListener('install',()=>self.skipWaiting());