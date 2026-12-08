#!/bin/bash

cd $(dirname "${BASH_SOURCE[0]}")

declare gpath=$("pwd")
declare project=""
if [[ $gpath =~ (.*\/)(.*) ]]; then
    project=${BASH_REMATCH[2]}
fi
export GOPATH="$gpath"
declare bin="$gpath/bin"
declare binka="$bin/$project"
declare src="$gpath/src/$project"
declare par=$1

if [[ $par == "b" ]]; then
    clear
    cd "$src"

    # declare err=$(go install -race 2>&1>/dev/null)
    # declare err=$(go install 2>&1>/dev/null)

    if ! go install; then
        echo
        exit 1
    fi

    if [[ -e $binka ]]; then
        echo "$project OK"
        echo
        exit 0
    fi

    echo "$binka not found"
    exit 1
fi

if [[ $par == "dd" ]]; then
    cd "$src"
    deadcode .
    exit 0
fi

if [[ $par ]]; then
    echo -e "\nThe parameter \"$par\" is wrong\n"
    exit -1
fi

if [[ -e $binka ]]; then
    cd $bin
    # GORACE="log_path=$bin/rc halt_on_error=1" $binka
    # $binka
    $binka > l.log 2>&1 &
else
    echo -e "$binka not found\n"
fi
