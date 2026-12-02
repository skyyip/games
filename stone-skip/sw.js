// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-54f6dccf7081.js');self.addEventListener('install',()=>self.skipWaiting());