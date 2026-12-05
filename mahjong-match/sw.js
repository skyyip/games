// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7fae38ffa18a.js');self.addEventListener('install',()=>self.skipWaiting());