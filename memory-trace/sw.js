// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4033aeb1af98.js');self.addEventListener('install',()=>self.skipWaiting());