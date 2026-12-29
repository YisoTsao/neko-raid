#!/bin/bash
# 平行跑代打：pm.sh 每組趟數 誰 走法 狀況 等級
for w in ${2//,/ }; do for q in ${3//,/ }; do node botm.mjs $1 $w $q ${4:-plain} ${5:-0} & done; done; wait
