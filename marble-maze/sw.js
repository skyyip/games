// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-29239dfa6da3.js');self.addEventListener('install',()=>self.skipWaiting());